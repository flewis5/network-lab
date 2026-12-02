# Security

## Report a problem with the lab

If you find a security problem in the lab itself, for example a design file that can run code in someone else's browser, please report it privately rather than in a public issue.

- **Reporters:** open the repository's **Security** tab, go to **Advisories** and click **Report a vulnerability**.
- **Repository owner:** switch this on once in **Settings**, under **Advanced Security**, next to **Private vulnerability reporting**, click **Enable**.

Please include the steps to reproduce it and, if possible, the design file involved. Fixes go into the latest version on `main`; older versions are not updated.

Security weaknesses in the example networks are not bugs: finding and fixing them is the point of the repair missions.

## What the lab does with data

- **It runs entirely in your browser.** There is no server, no sign-up and no tracking in the version published from this repository.
- **Your designs and progress stay on your device,** in the browser's local storage. Clearing your browser data removes them, so export anything you want to keep (File > Export this design (JSON)).
- **The only outside requests** are for the Inter and JetBrains Mono fonts from Google Fonts. Without them, the lab still works with your system fonts.
- **When the lab is published as a Claude artifact,** designs and progress are saved to the signed-in person's own storage instead, and the team readiness board shows colleagues which modules and missions each person has completed. It does not share designs.
- **Design files are cleaned before they load,** whether they come from a file, browser storage or the cloud: settings lose any characters that could inject markup, colours must be plain hex values, and names and notes are escaped whenever they are shown. The engine tests check this with a deliberately crafted file. Even so, only import designs from people you trust.

## Using the lab for real networks

The lab is a training tool. Its designs are sensible starting points, not a security assessment of any real network. Check current vendor advice and firmware, test changes in a maintenance window, and keep the client's own records of devices, rules and passwords outside the lab.
