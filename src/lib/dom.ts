export function $qs<K extends keyof HTMLElementTagNameMap>(selector: K, $el: Element): HTMLElementTagNameMap[K] | null
export function $qs<E extends Element = Element>(selector: string, $el: Element): E | null
export function $qs<K extends keyof HTMLElementTagNameMap>(selector: K): HTMLElementTagNameMap[K] | null
export function $qs<E extends Element = Element>(selector: string): E | null
export function $qs(selector: string, $el: Document | Element = document) {
	return $el.querySelector(selector)
}

export function $qsa<K extends keyof HTMLElementTagNameMap>(selector: K, $el: Element): NodeListOf<HTMLElementTagNameMap[K]>
export function $qsa<E extends Element = Element>(selector: string, $el: Element): NodeListOf<E>
export function $qsa<K extends keyof HTMLElementTagNameMap>(selector: K): NodeListOf<HTMLElementTagNameMap[K]>
export function $qsa<E extends Element = Element>(selector: string): NodeListOf<E>
export function $qsa(selector: string, $el: Document | Element = document) {
	return $el.querySelectorAll(selector)
}

export function $on<K extends keyof HTMLElementEventMap>($el: EventTarget, type: K, listener: (ev: HTMLElementEventMap[K]) => any): void
export function $on($el: EventTarget, type: string, listener: EventListener): void
export function $on($el: EventTarget, type: string, listener: EventListener) {
	$el.addEventListener(type, listener)
}

export function $onInput($el: EventTarget, listener: (ev: HTMLElementEventMap['input']) => any) {
	return $on($el, 'input', listener)
}
export function $onSubmit($el: EventTarget, listener: (ev: HTMLElementEventMap['submit']) => any) {
	return $on($el, 'submit', listener)
}
