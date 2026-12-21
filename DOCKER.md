# Docker Compose deployment

Run Compose from the repository root. The API service optionally loads operator-managed environment files; missing files are allowed. Keep these files outside version control and never add credentials to this repository.

```sh
MARKETPLACE_SERVICE_ENV_FILE=/absolute/path/to/marketplace-service.env \
MARKETPLACE_WEB_ENV_FILE=/absolute/path/to/marketplace-web.env \
REACT_APP_API=http://zinh-ga-7pesh2:30001 \
docker compose up --build -d
```

`MARKETPLACE_SERVICE_ENV_FILE` defaults to `./secrets/marketplace/marketplace-service.env`; `MARKETPLACE_WEB_ENV_FILE` defaults to `./secrets/marketplace/marketplace-web.env`. Both env files are optional and feed the API container. `REACT_APP_API` is a frontend build-time setting, defaulting to `http://localhost:30001`; set it to the API address reachable by browser clients before building the web image. The Compose configuration preserves the `marketplace_mongo_data` named volume and mounts API uploads from `./marketplace-service/public/uploads`.
