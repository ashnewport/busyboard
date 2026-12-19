// Emoji are drawn from bundled art (public/emoji, made by scripts/emoji.ts), not the device's font.

const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;

/** Every emoji in some text. */
export const emojiIn = (text: string) => text.match(EMOJI) ?? [];

/** The art's file name: code points in hex, joined by "-", with the variation selector dropped. */
export const fileOf = (emoji: string) =>
	[...emoji]
		.map((c) => c.codePointAt(0)!.toString(16))
		.filter((c) => c !== 'fe0f')
		.join('-');

/** The art's URL, relative to the page. */
export const emojiUrl = (emoji: string) => `./emoji/${fileOf(emoji)}.svg`;
