import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ── Global validation ──────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // ── Swagger / OpenAPI ──────────────────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle('Task Management API')
    .setDescription('Personal task management & assistant — API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // ── Start ──────────────────────────────────────────────────────────
  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 App ready at:          ${await app.getUrl()}`);
  console.log(`📖 Swagger docs at:       ${await app.getUrl()}/api/docs`);
}
bootstrap();
