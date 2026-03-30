# Exiger-Supplier-Portal

## Local Docker Run

Run the full stack locally with Docker Desktop:

```bash
/Applications/Docker.app/Contents/Resources/bin/docker compose up --build -d
```

The app will be available at:

- Frontend: `http://localhost:3100`
- Backend: `http://localhost:8181`
- Swagger UI: `http://localhost:8181/swagger-ui.html`

These defaults intentionally avoid common local collisions with other supplier projects. Override them when needed with:

```bash
SUPPLIER_PORTAL_FRONTEND_PORT=3000 SUPPLIER_PORTAL_BACKEND_PORT=8080 /Applications/Docker.app/Contents/Resources/bin/docker compose up --build -d
```

This Docker setup now defaults to a local mock-auth mode so the UI can load without Okta secrets. Override any defaults with shell env vars before starting the stack, for example:

```bash
APP_AUTH_ENABLED=true OKTA_DOMAIN=https://your-domain.okta.com/oauth2/default OKTA_CLIENT_ID=... OKTA_CLIENT_SECRET=... OKTA_API_TOKEN=... /Applications/Docker.app/Contents/Resources/bin/docker compose up --build -d
```

Stop the stack with:

```bash
/Applications/Docker.app/Contents/Resources/bin/docker compose down
```

## Team Members

| Name                  | Year      | Position            | Email                     | LinkedIn                                                            |
| --------------------- | --------- | ------------------- | ------------------------- | ------------------------------------------------------------------- |
| Thomas Huitema        | Junior    | Tech Lead           | thuitema@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/thomas-huitema/)              |
| Will Graham           | Junior    | Tech Lead           | wgraham1@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/will-graham-4623022a8/)       |
| Alan Chan             | Sophomore | Project Lead        | alanchan@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/alanchan8/)                   |
| James Miller          | Sophomore | Full-Stack Engineer | jmille65@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/james-miller-a0957832a/)      |
| Urjit Chakraborty     | Freshman  | Backend Engineer    | urjitc@terpmail.umd.edu   | [Profile](https://www.linkedin.com/in/urjit-chakraborty-6b855b260/) |
| Rachel Li             | Sophomore | Full-Stack Engineer | rli8416@terpmail.umd.edu  | [Profile](https://www.linkedin.com/in/rachel-w-li/)                 |
| Sai Praneeth Oruganti | Sophomore | Frontend Engineer   | sorugant@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/sp-oruganti/)                 |
| Miles McDonald        | Junior    | Full Stack Engineer | mmcdon11@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/miles-mcdonald-86275023b/)    |
| Ryan Li               | Sophomore | Frontend Engineer   | rli8397@terpmail.umd.edu  | [Profile](https://www.linkedin.com/in/ryan-li-174139257/)           |
| Tanush Kallem         | Sophomore | DevOps Engineer     | tkallem@terpmail.umd.edu  | [Profile](https://www.linkedin.com/in/tanush-kallem-74882b272)      |
| Mihira Murthy         | Freshman  | Project Manager     | mmurthy1@terpmail.umd.edu | [Profile]()                                                         |
| Siddhant Jain         | Sophomore | Backend Engineer    | jainsid@terpmail.umd.edu  | [Profile](https://www.linkedin.com/in/sidjain88tx/)                 |
| Alex Yang             | Sophomore | Backend Engineer    | ayang00@terpmail.umd.edu  | [Profile](https://www.linkedin.com/in/alexyang00/)                  |
| Amanda Tsai           | Junior    | Shadow              | atsai123@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/amanda-tsai-105935287/)       |
| Vincent Liu           | Sophomore | Shadow              | vincentl@terpmail.umd.edu | [Profile](https://www.linkedin.com/in/vincent-liu-cs/)              |
