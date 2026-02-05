import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true,
  });

  // Global validation pipe
  // BUG: skipMissingProperties allows empty strings to pass validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      skipMissingProperties: true, // This is the bug - should be false
    }),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Launchpad API')
    .setDescription('Feature Release Tracker API')
    .setVersion('1.2.3')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(3001);
  console.log('Launchpad API running on http://localhost:3001');
  console.log('Swagger docs: http://localhost:3001/api/docs');
}
bootstrap();
