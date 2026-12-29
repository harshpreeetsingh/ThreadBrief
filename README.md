# ThreadBrief

A morning GitHub inbox brief for self-hosted n8n. Find review requests, mentions and reported CI failures before digging through subscription traffic.

[Try the interactive sample](https://harshpreeetsingh.github.io/ThreadBrief/) · [Download the sample workflow](https://raw.githubusercontent.com/harshpreeetsingh/ThreadBrief/main/sample.json) · [Download the daily workflow](https://raw.githubusercontent.com/harshpreeetsingh/ThreadBrief/main/threadbrief.json)

![Sample inbox showing requests and CI alerts](preview.png)

## Try it in two minutes

Import `sample.json` into n8n and choose **Execute workflow**. Open **Build brief** and inspect the text field. The fixture produces nine unread threads, three requests or mentions and one CI alert. No account connection is needed. The repository names are fictional.

## Connect your inbox

1. Run [n8n Community Edition](https://docs.n8n.io/hosting/) on your own computer. Import `threadbrief.json` as a separate workflow.
2. Create a GitHub credential with the minimum read access supported by the [notifications endpoint](https://docs.github.com/en/rest/activity/notifications#list-notifications-for-the-authenticated-user). In n8n create a **Header Auth** credential with name `Authorization` and value `Bearer YOUR_TOKEN`. Select it on **Unread notifications**. Keep the token out of the workflow JSON.
3. Click **Execute workflow** and inspect **Build brief**. The workflow reads the first page of up to 100 unread notifications. It makes no changes on GitHub.
4. For delivery, configure your existing SMTP credential and your own sender and recipient addresses on **Optional private email**. Enable that node only after reviewing the output. Email includes repository names, titles and links, potentially from private projects. Notification titles are untrusted text.
5. Set your n8n timezone and change **Every morning** if needed. Publish the workflow to schedule it at 09:00. The host must be running. Without an output node, use manual runs to view results.

Local runs require no paid API or LLM. Email is optional and depends on your provider. Saved execution data is disabled in the workflow settings. Protect your local n8n instance and its backups.

## How it decides

| Priority | Signal | Interpretation |
|---|---|---|
| 1 | Review requested | Check the pull request |
| 2 | Mention, team mention or assignment | Check whether a response is needed |
| 3 | CI activity with failure wording | Verify the current run before troubleshooting |
| 4 | Author or comment activity | A conversation changed |
| 5 | Everything else | Catch up later |

The oldest update comes first within a priority. Thread IDs are deduplicated within each run. Unread items can recur tomorrow. Titles cannot establish whether a failure was resolved or a reply is required. Links are constructed from validated GitHub paths and fall back to Actions or the inbox. No thread bodies are fetched.

## Develop

Use Node.js 22 or later. No npm dependencies are required for the demo, generator or tests.

- Edit [triage.js](docs/triage.js) to change priorities shared by the demo and both workflows.
- Run `node build.js` to regenerate the imports, then `node --test test.js`.
- Open `docs/index.html` locally. The browser processes the sample or redacted JSON on the device.

Tested with n8n 2.50.20 using the sample workflow and a local mock HTTP inbox. Live GitHub credentials and SMTP delivery are user-configured.

MIT · Independent project

## Community

[Join the Discord](https://discord.gg/yzRuSd8bgT) for setup help, troubleshooting and ideas. Mention **ThreadBrief** in **#app-support**. Use GitHub Issues for reproducible bugs and report security concerns privately.
