import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApolloLink, InMemoryCache } from '@apollo/client/core';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { SetContextLink } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';
import { HttpLink } from 'apollo-angular/http';
import { API_URL, TOKEN_KEY } from '../constants';

export function apolloFactory() {
  const router = inject(Router);

  const authLink = new SetContextLink(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  });

  const errorLink = new ErrorLink(({ error }) => {
    if (CombinedGraphQLErrors.is(error)) {
      const isAuthError = error.errors.some(
        (e) =>
          e.extensions?.['code'] === 'UNAUTHENTICATED' ||
          e.message?.toLowerCase().includes('unauthorized'),
      );
      if (isAuthError) {
        localStorage.removeItem(TOKEN_KEY);
        router.navigate(['/login']);
      }
    }
  });
  
  const httpLink = inject(HttpLink);

  return {
    link: ApolloLink.from([errorLink, authLink, httpLink.create({ uri: API_URL })]),
    cache: new InMemoryCache(),
  };
}
