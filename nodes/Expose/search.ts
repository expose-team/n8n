export type SearchOperation = 'person' | 'company' | 'school';

const OPERATIONS = new Set<SearchOperation>(['person', 'company', 'school']);
const PERSON_FIELDS = new Set(['email', 'phone', 'profile_url']);
const ORGANIZATION_FIELDS = new Set(['domain', 'profile_url']);

export interface SearchQuery {
	type: SearchOperation;
	field: 'email' | 'phone' | 'profile_url' | 'domain';
	value: string;
}

export function isSearchOperation(value: string): value is SearchOperation {
	return OPERATIONS.has(value as SearchOperation);
}

/** Maps the visible n8n field to the query parameter Expose expects. */
export function identifierParameterName(operation: string, searchBy: string): string {
	if (operation === 'person') {
		if (searchBy === 'email') return 'email';
		if (searchBy === 'phone') return 'phone';
		if (searchBy === 'profile_url') return 'personProfileUrl';
	}
	if (operation === 'company' || operation === 'school') {
		if (searchBy === 'domain') return 'domain';
		if (searchBy === 'profile_url') return 'organizationProfileUrl';
	}
	throw new Error(fieldError(operation));
}

export function buildSearchQuery(input: {
	operation: string;
	searchBy: string;
	identifier: string;
}): SearchQuery {
	if (!isSearchOperation(input.operation)) {
		throw new Error('Choose a person, company, or school search.');
	}
	const allowed = input.operation === 'person' ? PERSON_FIELDS : ORGANIZATION_FIELDS;
	if (!allowed.has(input.searchBy)) {
		throw new Error(fieldError(input.operation));
	}
	const value = input.identifier.trim();
	if (!value) {
		throw new Error('Enter the email, phone, profile URL, or domain to search.');
	}
	return {
		type: input.operation,
		field: input.searchBy as SearchQuery['field'],
		value,
	};
}

function fieldError(operation: string): string {
	if (operation === 'person') {
		return 'Search a person by email, phone, or profile URL.';
	}
	if (operation === 'company' || operation === 'school') {
		return `Search a ${operation} by domain or profile URL.`;
	}
	return 'Choose a person, company, or school search.';
}

/** Turns the `{ data }` body from GET /api/search into one JSON object per match. */
export function itemsFromBody(body: unknown): Record<string, unknown>[] {
	const report =
		body && typeof body === 'object' && 'data' in body ? (body as { data: unknown }).data : body;

	if (Array.isArray(report)) {
		return report.map((entry) =>
			entry && typeof entry === 'object' && !Array.isArray(entry)
				? (entry as Record<string, unknown>)
				: { value: entry },
		);
	}

	if (report && typeof report === 'object') {
		return [report as Record<string, unknown>];
	}

	return [{ data: report ?? null }];
}
