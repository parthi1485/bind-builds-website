// This standalone Google Apps Script is separate from the website lead receiver.
const VISITOR_RECIPIENT = 'bindbuilds@gmail.com';
const MAIL_RESERVE = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

// Run from the private script editor after deploying the web app as its owner.
function setUpVisitorEmail() {
  MailApp.getRemainingDailyQuota(); // Request the owner's mail permission.
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty('DEPLOYMENT_URL') || ScriptApp.getService().getUrl() || '';
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
    throw new Error('Deploy the web app first. If needed, set DEPLOYMENT_URL in Script Properties to its /exec URL.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const secret = props.getProperty('VISITOR_EMAIL_KEY') || (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperties({ VISITOR_EMAIL_KEY: secret, VISITOR_EMAIL_RELAY: url + '#' + secret });
  } finally { lock.releaseLock(); }
}

function result(status) {
  return ContentService.createTextOutput(JSON.stringify({ status: status }))
    .setMimeType(ContentService.MimeType.JSON);
}

function validSignature(message, signature, key) {
  if (typeof signature !== 'string' || !/^[a-f0-9]{64}$/.test(signature)) return false;
  const bytes = Utilities.computeHmacSha256Signature(message, key, Utilities.Charset.UTF_8);
  const hex = bytes.map(function (n) { return ('0' + (n & 255).toString(16)).slice(-2); }).join('');
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

function pruneVisits(props, now) {
  const day = Math.floor(now / DAY_MS).toString();
  if (props.getProperty('PRUNED_DAY') === day) return;
  const entries = props.getProperties();
  for (const name in entries) {
    if (name.indexOf('visit:') === 0 && Number(entries[name]) < now - 2 * DAY_MS) props.deleteProperty(name);
  }
  props.setProperty('PRUNED_DAY', day);
}

function doPost(e) {
  const raw = e && e.postData && e.postData.contents;
  if (!raw || raw.length > 2000) return result('invalid');
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('VISITOR_EMAIL_KEY');
  if (!key) return result('unconfigured');
  let visit;
  try {
    const envelope = JSON.parse(raw);
    if (typeof envelope.message !== 'string' || !validSignature(envelope.message, envelope.signature, key)) return result('invalid');
    visit = JSON.parse(envelope.message);
  } catch (err) { return result('invalid'); }
  const now = Date.now();
  if (!visit || !Number.isFinite(visit.at) || Math.abs(now - visit.at) > 5 * 60000 ||
      !/^[0-9a-f-]{36}$/i.test(visit.id) || !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(visit.page)) return result('invalid');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(6500)) return result('retry');
  try {
    pruneVisits(props, now);
    const id = 'visit:' + visit.id;
    if (props.getProperty(id)) return result('duplicate');
    if (MailApp.getRemainingDailyQuota() <= MAIL_RESERVE) return result('limited');
    const cache = CacheService.getScriptCache();
    const minute = Math.floor(now / 60000);
    const paceKey = 'pace:' + minute + ':' + visit.pace;
    const count = visit.pace ? Number(cache.get(paceKey) || 0) : 0;
    if (count >= 10) return result('limited');
    const when = Utilities.formatDate(new Date(visit.at), 'Asia/Kolkata', 'dd MMM yyyy, h:mm a') + ' IST';
    const location = [visit.city, visit.country].filter(Boolean).join(', ') || 'Unavailable';
    const body = [
      'A visitor opened https://www.bindbuilds.com' + visit.page, '',
      when,
      [visit.device, visit.os, visit.browser].filter(Boolean).join(' · '),
      'Approximate location — ' + location, '',
      'Follow page changes and actions in tawk.to while the visit is active.',
      'https://dashboard.tawk.to/'
    ].join('\n');
    // Reserve before sending so a lost HTTP response cannot send a second email.
    props.setProperty(id, String(now));
    try {
      MailApp.sendEmail({ to: VISITOR_RECIPIENT, subject: 'Bind Builds visitor · ' + visit.page, body: body, name: 'Bind Builds website' });
    } catch (err) {
      props.deleteProperty(id);
      return result('retry');
    }
    if (visit.pace) cache.put(paceKey, String(count + 1), 120);
    return result('sent');
  } finally { lock.releaseLock(); }
}
