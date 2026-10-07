# Campus Help Desk

## Run
```
npm install
npm start
```
Open http://localhost:3000

## API
| Method | Endpoint            | Description        |
|--------|---------------------|--------------------|
| GET    | /api/requests       | Get all requests   |
| GET    | /api/requests/:id   | Get one request    |
| POST   | /api/requests       | Create a request   |
| PUT    | /api/requests/:id   | Update a request   |
| DELETE | /api/requests/:id   | Delete a request   |

Data is stored in `requests.json` using the Node.js `fs` module.
