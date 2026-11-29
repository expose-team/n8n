import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ExposeApi implements ICredentialType {
	name = 'exposeApi';

	displayName = 'Expose API';

	icon: Icon = { light: 'file:../icons/expose.svg', dark: 'file:../icons/expose.dark.svg' };

	documentationUrl = 'https://expose.team/platform/integrations';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Copy the key from Expose, under Integrations',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://expose.team',
			url: '/api/api-key',
			method: 'GET',
		},
	};
}
