# Visitor arrival emails

Each eligible visit sends one email to bindbuilds@gmail.com. A visit expires after 30 minutes of inactivity across page navigation and foreground activity. Google Apps Script handles mail independently of the lead sheet. The iPhone push uses tawk.to.

1. In the Bind Builds Google account, create a standalone [Apps Script project](https://script.google.com/home/projects/create), name it **Bind Builds Visitor Email**, and replace its default code with [Code.gs](./Code.gs).
2. Choose **Deploy → New deployment → Web app**. Execute as the account owner and allow access to **Anyone**. Click **Deploy** and authorize sending email. Only signed website requests can send mail, and the recipient is fixed.
3. Run **setUpVisitorEmail** in the script editor. In **Project Settings → Script Properties**, copy the full value of **VISITOR_EMAIL_RELAY**. It contains a secret. If the editor cannot detect the deployment URL, put the deployed **/exec** address in the **DEPLOYMENT_URL** script property and run the setup again.
4. In the existing **bind-builds-website** Vercel project, add that value as the sensitive **Production** environment variable **VISITOR_EMAIL_RELAY** and redeploy. Keep it server-side.
5. Open [Packages](https://www.bindbuilds.com/packages) in a fresh private browser, check for an arrival email, then change pages and refresh. Only the first page should produce an email. A browser privacy signal or the website monitoring opt-out should suppress both channels.

The email includes the entry page, India time, device, browser and approximate location when available. The client retries a temporary failure on the next page, on reconnect and once after 30 seconds. The relay checks Google’s remaining daily mail quota and keeps ten sends in reserve for other business email. It also permits up to ten arrivals per network per minute. Free Gmail quota exhaustion or a sustained outage can prevent a visit from producing an email. [Google mail quotas](https://developers.google.com/apps-script/guides/services/quotas)
