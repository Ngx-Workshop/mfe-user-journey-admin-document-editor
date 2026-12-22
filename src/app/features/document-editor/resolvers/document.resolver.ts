import { inject } from '@angular/core';
import { createUrlTreeFromSnapshot, RedirectCommand, ResolveFn } from '@angular/router';
import { catchError, map, of, take } from 'rxjs';
import { NavigationService } from '../state/navigation.service';
import { ResolvedWorkshopEntry } from '../models/workshop-journey';

export const documentResolver: ResolveFn<ResolvedWorkshopEntry | null> = (route) => {
  const navigation = inject(NavigationService);
  const id = route.paramMap.get('documentId');
  if (!id) {
    return navigation.getCurrentWorkshop().pipe(
      take(1),
      map((workshop) =>
        workshop
          ? new RedirectCommand(
              createUrlTreeFromSnapshot(route, [
                workshop.workshopDocuments?.[0]?._id ?? 'create-page',
              ]),
              { replaceUrl: true }
            )
          : null
      )
    );
  }
  return navigation.navigateToDocument(id).pipe(catchError(() => of(null)));
};
