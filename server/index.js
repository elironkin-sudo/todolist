import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';

const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
const port = Number(process.env.PORT) || 3000;

if (!existsSync(dist)) {
  console.error('client/dist is missing. Run "npm run build" first.');
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.use(express.static(dist));

// Local use only: not exposed to other machines on the network.
app.listen(port, 'localhost', (error) => {
  if (error) {
    console.error(`Could not start on port ${port}: ${error.message}`);
    process.exit(1);
  }
  console.log(`TaskBoard: http://localhost:${port}`);
});
