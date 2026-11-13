export type ErrorSeverity = 'warning' | 'error';

class ErrorState {
	public active = $state(false);
	public severity: ErrorSeverity = $state('warning');
	public title = $state('');
	public message = $state('');

	public resetError() {
		this.active = false;
		this.severity = 'warning';
		this.title = '';
		this.message = '';
	}

	public setState(active: boolean, severity: ErrorSeverity, title: string, message?: string) {
		this.active = active;
		this.severity = severity;
		this.title = title;
		this.message = message ?? '';
	}
}

// Client-side only: never import this from server code (e.g. *.remote.ts),
// where a module-level instance would be shared across all requests.
const errorState = new ErrorState();

export default errorState;
