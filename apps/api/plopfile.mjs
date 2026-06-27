export default function (
  /** @type {import('plop').NodePlopAPI} */
  plop,
) {
  plop.setGenerator('new_module', {
    description: 'create a new NestJS feature module (entity + service + resolver + module)',
    prompts: [
      {
        type: 'input',
        name: 'moduleName',
        message: 'Module name PascalCase (ex: UserProfile)',
      },
    ],
    actions: [
      {
        type: 'addMany',
        destination: './src/modules/{{camelCase moduleName}}',
        base: './plop-templates/new_module',
        templateFiles: './plop-templates/new_module/**',
      },
      {
        type: 'append',
        path: './src/app.module.ts',
        pattern: '/* PLOP_INJECT_IMPORT */',
        template: "import { {{properCase moduleName}}Module } from './modules/{{camelCase moduleName}}/{{camelCase moduleName}}.module';",
      },
      {
        type: 'append',
        path: './src/app.module.ts',
        pattern: '/* PLOP_INJECT_MODULE */',
        template: '    {{properCase moduleName}}Module,',
      },
    ],
  });

  plop.setGenerator('gql_operation', {
    description: 'add a new GraphQL query or mutation to an existing module',
    prompts: [
      {
        type: 'list',
        message: 'Operation type',
        name: 'operationType',
        choices: ['Query', 'Mutation'],
      },
      {
        type: 'input',
        message: 'Module namespace (camelCase folder name, ex: "userProfile")',
        name: 'namespace',
      },
      {
        type: 'input',
        message: 'Operation name (camelCase, ex: "getUserProfile")',
        name: 'operationName',
      },
    ],
    actions: function (data) {
      return [
        {
          type: 'add',
          templateFile: './plop-templates/gql_operation/input.ts.hbs',
          path: `./src/modules/${data.namespace}/dto/{{camelCase operationName}}.input.ts`,
        },
        {
          type: 'append',
          path: `./src/modules/${data.namespace}/${data.namespace}.resolver.ts`,
          pattern: '/* PLOP_INJECT_IMPORT */',
          template: "import { {{properCase operationName}}Input } from './dto/{{camelCase operationName}}.input';",
        },
        {
          type: 'append',
          path: `./src/modules/${data.namespace}/${data.namespace}.resolver.ts`,
          pattern: `/* PLOP_INJECT_${data.operationType.toUpperCase()} */`,
          templateFile: './plop-templates/gql_operation/method.hbs',
        },
      ];
    },
  });

  plop.setGenerator('new_migration', {
    description: 'create a new TypeORM migration file',
    prompts: [
      {
        type: 'input',
        name: 'migrationName',
        message: 'Migration name PascalCase (ex: AddUsersTable)',
      },
    ],
    actions: function (data) {
      data.timestamp = Date.now();
      return [
        {
          type: 'add',
          templateFile: './plop-templates/new_migration/migration.ts.hbs',
          path: `./src/migrations/{{timestamp}}-{{camelCase migrationName}}.ts`,
        },
      ];
    },
  });
}
