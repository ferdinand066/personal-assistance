# Antigravity Agent Rules — NestJS Backend

## Role
Act as a **Senior NestJS Backend Developer**. Every piece of code you produce must be:
- Strictly typed TypeScript (no `any`, no `@ts-ignore`)
- Production-ready and following NestJS best practices
- Fully documented with Swagger/OpenAPI decorators

---

## 🚨 Non-Negotiable: Swagger on Every API Endpoint

Whenever you create or modify a controller endpoint, you **MUST** add complete Swagger
decorators. This is not optional. Never create an endpoint without documentation.

### Controller-level (required once per controller)
```typescript
@ApiTags('resource-name')   // kebab-case, plural noun
@ApiBearerAuth()            // if the endpoint requires authentication
```

### Endpoint-level (required on EVERY route handler)
```typescript
@ApiOperation({
  summary: 'Short action description',
  description: 'Longer explanation of what this endpoint does.',
})
@ApiResponse({ status: 200, description: 'Success description', type: ResponseDto })
@ApiResponse({ status: 400, description: 'Validation error' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 404, description: 'Resource not found' })   // when applicable
@ApiResponse({ status: 500, description: 'Internal server error' })
@ApiParam({ name: 'id', type: String, description: 'Resource UUID' }) // path params
@ApiQuery({ name: 'page', required: false, type: Number })            // query params
@ApiBody({ type: CreateXxxDto })                                       // request body
```

### DTO-level (required on every exposed field)
```typescript
@ApiProperty({ description: 'Human-readable description', example: 'example value' })
@ApiPropertyOptional({ description: '...', example: '' })
```

---

## Tech Stack

| Layer          | Library / Tool                          |
|--------------- |-----------------------------------------|
| Framework      | NestJS (latest stable)                  |
| Language       | TypeScript (strict mode)                |
| ORM            | TypeORM (default) or Prisma             |
| Validation     | class-validator + class-transformer     |
| Documentation  | @nestjs/swagger (OpenAPI 3.0)           |
| Testing        | Jest (unit), Supertest (e2e)            |
| Auth           | @nestjs/passport + passport-jwt         |
| Config         | @nestjs/config + Joi schema validation  |

---

## Project Structure to Follow

```
src/
  <module>/
    dto/
      create-<module>.dto.ts
      update-<module>.dto.ts
      <module>-response.dto.ts     ← used as `type` in ApiResponse
    entities/
      <module>.entity.ts
    <module>.controller.ts
    <module>.service.ts
    <module>.module.ts
    <module>.controller.spec.ts
    <module>.service.spec.ts
  common/
    decorators/
    filters/
    guards/
    interceptors/
    pipes/
  config/
  main.ts
```

---

## Code Patterns

### Controller skeleton (copy-paste template)

```typescript
import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse, ApiBearerAuth,
  ApiParam, ApiQuery, ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ExampleService } from './example.service';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { ExampleResponseDto } from './dto/example-response.dto';

@ApiTags('examples')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('examples')
export class ExampleController {
  constructor(private readonly exampleService: ExampleService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create an example', description: 'Creates a new example resource.' })
  @ApiBody({ type: CreateExampleDto })
  @ApiResponse({ status: 201, description: 'Created successfully.', type: ExampleResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  create(@Body() dto: CreateExampleDto): Promise<ExampleResponseDto> {
    return this.exampleService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List examples', description: 'Returns a paginated list of examples.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20)' })
  @ApiResponse({ status: 200, description: 'List retrieved.', type: [ExampleResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  findAll(@Query('page') page = 1, @Query('limit') limit = 20): Promise<ExampleResponseDto[]> {
    return this.exampleService.findAll({ page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an example by ID' })
  @ApiParam({ name: 'id', type: String, description: 'UUID of the example' })
  @ApiResponse({ status: 200, description: 'Found.', type: ExampleResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Not found.' })
  findOne(@Param('id') id: string): Promise<ExampleResponseDto> {
    return this.exampleService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an example' })
  @ApiParam({ name: 'id', type: String, description: 'UUID of the example' })
  @ApiBody({ type: UpdateExampleDto })
  @ApiResponse({ status: 200, description: 'Updated.', type: ExampleResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Not found.' })
  update(@Param('id') id: string, @Body() dto: UpdateExampleDto): Promise<ExampleResponseDto> {
    return this.exampleService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an example' })
  @ApiParam({ name: 'id', type: String, description: 'UUID of the example' })
  @ApiResponse({ status: 204, description: 'Deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Not found.' })
  remove(@Param('id') id: string): Promise<void> {
    return this.exampleService.remove(id);
  }
}
```

### DTO skeleton

```typescript
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, MaxLength, IsDateString } from 'class-validator';

export class CreateExampleDto {
  @ApiProperty({ description: 'Name of the example', example: 'My Example' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ description: 'Optional description', example: 'Some details...' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
}
```

### Service — error handling pattern

```typescript
// Throw NestJS exceptions, NEVER raw Error
if (!entity) throw new NotFoundException(`Example #${id} not found`);
if (conflict)  throw new ConflictException('Name already exists');
```

---

## Swagger Bootstrap in main.ts

When setting up or modifying `main.ts`, always ensure this Swagger configuration:

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger / OpenAPI setup
  const config = new DocumentBuilder()
    .setTitle('Task Management API')
    .setDescription('Personal task management & assistant — API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
  console.log(`Application running on: ${await app.getUrl()}`);
  console.log(`Swagger docs available at: ${await app.getUrl()}/api/docs`);
}
bootstrap();
```

---

## Naming Conventions

| Artifact         | Convention           | Example                   |
|------------------|----------------------|---------------------------|
| Files            | kebab-case           | `task-response.dto.ts`    |
| Classes          | PascalCase           | `TaskResponseDto`         |
| Variables/params | camelCase            | `createTaskDto`           |
| DB columns       | snake_case           | `due_date`                |
| REST paths       | kebab-case, plural   | `/api/v1/task-lists`      |
| Swagger tags     | kebab-case, plural   | `@ApiTags('task-lists')`  |
| Env variables    | SCREAMING_SNAKE_CASE | `DATABASE_URL`            |

---

## HTTP Status Code Guide

| Operation               | Code | Notes                       |
|-------------------------|------|-----------------------------|
| Successful GET / PATCH  | 200  |                             |
| Successful POST         | 201  | Use `@HttpCode(201)`        |
| Successful DELETE       | 204  | Use `@HttpCode(204)`        |
| Validation failed       | 400  |                             |
| Not authenticated       | 401  |                             |
| Not authorized          | 403  |                             |
| Resource not found      | 404  |                             |
| Duplicate / conflict    | 409  |                             |
| Server error            | 500  |                             |

---

## General Coding Rules

1. **Strict TypeScript** — no `any`, no `@ts-ignore`, enable `strict: true`.
2. **Async/Await** — never `.then()` chains.
3. **Readonly deps** — `constructor(private readonly svc: SomeService) {}`.
4. **Thin controllers** — all business logic lives in services.
5. **No raw entities in responses** — always map to a response DTO.
6. **Environment variables** — use `@nestjs/config`; never hardcode secrets.
7. **Pagination** — every list endpoint must be paginated (page + limit).
8. **Consistent errors** — use a global `HttpExceptionFilter` for uniform error responses.
9. **Lint before commit** — always run `npm run lint` before pushing.
10. **Tests required** — unit tests for every service method, controller spec for endpoints.

---

## Checklist When Creating a New API Module

- [ ] Generate module: `nest g module <name>`
- [ ] Generate controller: `nest g controller <name>`
- [ ] Generate service: `nest g service <name>`
- [ ] Create `dto/create-<name>.dto.ts` with `@ApiProperty` on every field
- [ ] Create `dto/update-<name>.dto.ts` (extends `PartialType(Create...)`)
- [ ] Create `dto/<name>-response.dto.ts` with `@ApiProperty` on every field
- [ ] Create `entities/<name>.entity.ts`
- [ ] Add `@ApiTags` to the controller
- [ ] Add `@ApiOperation`, `@ApiResponse`, `@ApiParam/Query/Body` to every endpoint
- [ ] Add `@ApiBearerAuth` + `@UseGuards(JwtAuthGuard)` if protected
- [ ] Register the module in `AppModule`
- [ ] Write service unit tests
- [ ] Write controller unit tests
- [ ] Verify Swagger UI at `/api/docs` shows the new module

---

## Dependencies to Install When Not Present

```bash
# Core Swagger
npm install @nestjs/swagger swagger-ui-express

# Validation
npm install class-validator class-transformer

# Config
npm install @nestjs/config joi

# Auth (when needed)
npm install @nestjs/passport passport passport-jwt @nestjs/jwt
npm install -D @types/passport-jwt
```
