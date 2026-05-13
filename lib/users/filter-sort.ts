import type { EnrichedUser } from "@/lib/json-placeholder/enrichment";
import type { UsersListQuery } from "@/lib/users/list-params";

/** Filter + sort (client-side). */
export function applyListQuery(
  users: EnrichedUser[],
  query: UsersListQuery,
): EnrichedUser[] {
  let rows = [...users];

  const qLower = query.q.trim().toLowerCase();
  if (qLower) {
    rows = rows.filter((u) => {
      const name = u.name?.toLowerCase() ?? "";
      const email = u.email?.toLowerCase() ?? "";
      return name.includes(qLower) || email.includes(qLower);
    });
  }

  switch (query.activity) {
    case "has_pending":
      rows = rows.filter((u) => u.todosPending > 0);
      break;
    case "no_completed":
      rows = rows.filter((u) => u.todosCompleted === 0);
      break;
    default:
      break;
  }

  switch (query.sort) {
    case "name-desc":
      rows.sort(
        (a, b) =>
          collator().compare(normName(a.name), normName(b.name)) * -1,
      );
      break;
    case "pending-desc":
      rows.sort((a, b) => {
        const d = b.todosPending - a.todosPending;
        return d !== 0 ? d : collator().compare(normName(a.name), normName(b.name));
      });
      break;
    case "name-asc":
    default:
      rows.sort((a, b) =>
        collator().compare(normName(a.name), normName(b.name)),
      );
  }

  return rows;
}

function normName(value: string) {
  return value?.trim() ?? "";
}

let _collator: Intl.Collator | undefined;

function collator(): Intl.Collator {
  if (!_collator) _collator = new Intl.Collator(undefined, { sensitivity: "base" });
  return _collator;
}
