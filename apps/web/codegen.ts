import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: 'src/graphql/api_schema.graphql',
  documents: [
    'src/graphql/fragments.gql',
    'src/graphql/queries.gql',
    'src/graphql/mutations.gql',
  ],
  generates: {
    'src/graphql/generated/graphql.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-apollo-angular',
      ],
      config: {
        addExplicitOverride: true,
        apolloAngularVersion: 7,
        sdkClass: false,
        strictScalars: false,
        enumsAsTypes: true,
        maybeValue: 'T | null | undefined',
      },
    },
  },
};

export default config;
