import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 3000;
  const logger = new Logger('Main');
  const config = new DocumentBuilder()
    .setTitle('Payments-plan')
    .setDescription('Payments-plans API')
    .setVersion('1.0')
    .addTag('plans')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app
    .listen(port)
    .then(() =>
      logger.log(
        `Open API Documentation available on http://localhost:${port}/api/`,
      ),
    );
}
bootstrap();
