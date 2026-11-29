import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
	buildSearchQuery,
	identifierParameterName,
	itemsFromBody,
} from '../nodes/Expose/search.ts';

describe('buildSearchQuery', () => {
	it('trims a person email and keeps a single field', () => {
		assert.deepEqual(
			buildSearchQuery({
				operation: 'person',
				searchBy: 'email',
				identifier: '  jane@example.com  ',
			}),
			{ type: 'person', field: 'email', value: 'jane@example.com' },
		);
	});

	it('keeps the leading plus on a phone number', () => {
		assert.deepEqual(
			buildSearchQuery({
				operation: 'person',
				searchBy: 'phone',
				identifier: '+14155551234',
			}),
			{ type: 'person', field: 'phone', value: '+14155551234' },
		);
	});

	it('rejects a domain on a person search', () => {
		assert.throws(
			() =>
				buildSearchQuery({
					operation: 'person',
					searchBy: 'domain',
					identifier: 'acme.com',
				}),
			/email, phone, or profile URL/,
		);
	});

	it('searches a company or school by domain or profile URL', () => {
		assert.deepEqual(
			buildSearchQuery({
				operation: 'company',
				searchBy: 'domain',
				identifier: 'acme.com',
			}),
			{ type: 'company', field: 'domain', value: 'acme.com' },
		);
		assert.deepEqual(
			buildSearchQuery({
				operation: 'school',
				searchBy: 'profile_url',
				identifier: 'https://www.linkedin.com/school/mit',
			}),
			{
				type: 'school',
				field: 'profile_url',
				value: 'https://www.linkedin.com/school/mit',
			},
		);
	});

	it('rejects an empty identifier and an unknown operation', () => {
		assert.throws(
			() => buildSearchQuery({ operation: 'person', searchBy: 'email', identifier: '   ' }),
			/Enter the email/,
		);
		assert.throws(
			() => buildSearchQuery({ operation: 'place', searchBy: 'email', identifier: 'a@b.c' }),
			/person, company, or school/,
		);
	});
});

describe('identifierParameterName', () => {
	it('points at the field that is visible for that search', () => {
		assert.equal(identifierParameterName('person', 'email'), 'email');
		assert.equal(identifierParameterName('person', 'phone'), 'phone');
		assert.equal(identifierParameterName('person', 'profile_url'), 'personProfileUrl');
		assert.equal(identifierParameterName('company', 'domain'), 'domain');
		assert.equal(identifierParameterName('school', 'profile_url'), 'organizationProfileUrl');
	});
});

describe('itemsFromBody', () => {
	it('unwraps a single report object', () => {
		assert.deepEqual(itemsFromBody({ data: { id: 1, names: [] } }), [{ id: 1, names: [] }]);
	});

	it('returns one item per match when data is a list', () => {
		assert.deepEqual(itemsFromBody({ data: [{ id: 1 }, { id: 2 }] }), [{ id: 1 }, { id: 2 }]);
	});

	it('returns no items when the match list is empty', () => {
		assert.deepEqual(itemsFromBody({ data: [] }), []);
	});

	it('keeps a null report visible', () => {
		assert.deepEqual(itemsFromBody({ data: null }), [{ data: null }]);
	});

	it('passes through a body that is already the report', () => {
		assert.deepEqual(itemsFromBody({ id: 7 }), [{ id: 7 }]);
	});
});
