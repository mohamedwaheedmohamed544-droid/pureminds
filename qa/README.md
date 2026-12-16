# QA scripts
```bash
cd qa && npm init -y && npm i puppeteer-core axe-core lighthouse
python3 serve.py ../out 4173 &            # serve the static build
node crawl.mjs                             # console errors + axe on every page
node func.mjs                              # functional assertions
./api.sh http://127.0.0.1:3000             # lead API cases (server build, LEADS_WRITE_LOCAL=true)
```
Edit the Chrome path in the scripts (`/usr/bin/google-chrome`) for your machine.
