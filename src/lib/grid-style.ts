export function gridCols(count: number): string {
	if (count === 1) {
		return "grid-cols-1";
	} else if (count <= 4) {
		return "grid-cols-2";
	}

	return "grid-cols-3";
}
