import { app } from './app';
import { validateEnv } from './lib/env';

const env = validateEnv();

app.listen(env.PORT, () => {
  console.log(
    JSON.stringify({
      level: 30,
      time: new Date().toISOString(),
      msg: 'campusfix-server started',
      port: env.PORT,
      nodeEnv: env.NODE_ENV,
    }),
  );
});
