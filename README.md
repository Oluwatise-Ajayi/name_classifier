# Name Classification API

This is a simple Node.js and Express API endpoint that integrates with the external [Genderize API](https://genderize.io/) and returns a processed, structured response based on the provided `name`.

## Setup

1. Clone the repository.
2. Install the necessary dependencies:

   ```bash
   npm install
   ```

3. Start the application:

   ```bash
   node index.js
   ```
   
   The server defaults to port `3000`, but you can customize this by setting the `PORT` environment variable.

## Endpoint Details

### Classify Name
**URL:** `GET /api/classify`  
**Query Parameters:**
- `name` (required, string): The name to be processed.

**Response Structure (Success - 200 OK):**

```json
{
  "status": "success",
  "data": {
    "name": "john",
    "gender": "male",
    "probability": 0.99,
    "sample_size": 1234,
    "is_confident": true,
    "processed_at": "2026-04-01T12:00:00Z"
  }
}
```

- `sample_size` comes from the `count` attribute in Genderize's raw response.
- `is_confident` is `true` only if `probability >= 0.7` and `sample_size >= 100`.
-  Includes `Access-Control-Allow-Origin: *` CORS Header.

**Error Handling:**
- `400 Bad Request`: `Missing or empty name parameter`
- `422 Unprocessable Entity`: `name is not a string`
- `404 Not Found`: `No prediction available for the provided name` (Returned if the upstream API returns `null` gender or `0` count).
- `500/502`: `Upstream or server failure`
