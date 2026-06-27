import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`Nest application successfully started on port ${port}`);
  console.log(`GraphQL playground available at http://localhost:${port}/graphql`);
  console.log(`GraphQL SDL available at http://localhost:${port}/graphql/sdl`);
}

bootstrap();
