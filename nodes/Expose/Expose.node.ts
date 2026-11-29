import {
	NodeConnectionTypes,
	NodeOperationError,
	type IDataObject,
	type IExecuteSingleFunctions,
	type IHttpRequestOptions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';

import { buildSearchQuery, identifierParameterName, itemsFromBody } from './search';

const searchRouting = {
	request: {
		method: 'GET' as const,
		url: '/api/search',
	},
	send: {
		preSend: [sendSearch],
	},
	output: {
		postReceive: [unwrapReport],
	},
};

async function sendSearch(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const operation = this.getNodeParameter('operation') as string;
	const searchBy =
		operation === 'person'
			? (this.getNodeParameter('personSearchBy') as string)
			: (this.getNodeParameter('organizationSearchBy') as string);

	let parameterName: string;
	try {
		parameterName = identifierParameterName(operation, searchBy);
	} catch (error) {
		throw new NodeOperationError(this.getNode(), error instanceof Error ? error : 'Invalid search');
	}

	const identifier = this.getNodeParameter(parameterName) as string;
	let query;
	try {
		query = buildSearchQuery({ operation, searchBy, identifier });
	} catch (error) {
		throw new NodeOperationError(this.getNode(), error instanceof Error ? error : 'Invalid search');
	}

	requestOptions.qs = {
		...requestOptions.qs,
		type: query.type,
		[query.field]: query.value,
	};
	return requestOptions;
}

async function unwrapReport(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	const output: INodeExecutionData[] = [];
	for (const item of items) {
		for (const json of itemsFromBody(item.json)) {
			output.push({ json: json as IDataObject, pairedItem: item.pairedItem });
		}
	}
	return output;
}

export class Expose implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Expose',
		name: 'expose',
		icon: { light: 'file:../../icons/expose.svg', dark: 'file:../../icons/expose.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Search people, companies, and schools on Expose',
		defaults: {
			name: 'Expose',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'exposeApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://expose.team',
			headers: {
				Accept: 'application/json',
				source: 'n8n',
			},
		},
		properties: [
			{
				displayName: 'One search uses one credit. A name alone is not a search.',
				name: 'notice',
				type: 'notice',
				default: '',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Find Person',
						value: 'person',
						action: 'Find a person',
						description: 'Find a person by email, phone, or profile URL',
						routing: searchRouting,
					},
					{
						name: 'Find Company',
						value: 'company',
						action: 'Find a company',
						description: 'Find a company by domain or profile URL',
						routing: searchRouting,
					},
					{
						name: 'Find School',
						value: 'school',
						action: 'Find a school',
						description: 'Find a school by domain or profile URL',
						routing: searchRouting,
					},
				],
				default: 'person',
			},
			{
				displayName: 'Search By',
				name: 'personSearchBy',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Email', value: 'email' },
					{ name: 'Phone', value: 'phone' },
					{ name: 'Profile URL', value: 'profile_url' },
				],
				default: 'email',
				displayOptions: {
					show: {
						operation: ['person'],
					},
				},
			},
			{
				displayName: 'Search By',
				name: 'organizationSearchBy',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Domain', value: 'domain' },
					{ name: 'Profile URL', value: 'profile_url' },
				],
				default: 'domain',
				displayOptions: {
					show: {
						operation: ['company', 'school'],
					},
				},
			},
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'name@example.com',
				description: 'Email address to search',
				displayOptions: {
					show: {
						operation: ['person'],
						personSearchBy: ['email'],
					},
				},
			},
			{
				displayName: 'Phone',
				name: 'phone',
				type: 'string',
				required: true,
				default: '',
				placeholder: '+14155551234',
				description: 'Phone number with country code',
				displayOptions: {
					show: {
						operation: ['person'],
						personSearchBy: ['phone'],
					},
				},
			},
			{
				displayName: 'Profile URL',
				name: 'personProfileUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://www.linkedin.com/in/jane-doe',
				description: 'Profile URL to search',
				displayOptions: {
					show: {
						operation: ['person'],
						personSearchBy: ['profile_url'],
					},
				},
			},
			{
				displayName: 'Domain',
				name: 'domain',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'acme.com',
				description: 'Website domain to search',
				displayOptions: {
					show: {
						operation: ['company', 'school'],
						organizationSearchBy: ['domain'],
					},
				},
			},
			{
				displayName: 'Profile URL',
				name: 'organizationProfileUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://www.linkedin.com/company/acme',
				description: 'Profile URL to search',
				displayOptions: {
					show: {
						operation: ['company', 'school'],
						organizationSearchBy: ['profile_url'],
					},
				},
			},
		],
	};
}
