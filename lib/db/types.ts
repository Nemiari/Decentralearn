export type DataColumn = {
	/** Key for the column */
	k: string;
	/** Type of the column in JavaScript */
	t: any;
	/** SQL data type */
	T: string;
	/** SQL default value */
	default?: string;
	/** SQL flags */
	flags?: string;
	/** Whether the SQL column can be null */
	nullable?: boolean;
	/** Whether this field contains priviledged data */
	priviledged?: boolean;
	/** Function to encode the value for storage */
	encode?: (value: any) => any;
	/** Function to decode the value from storage */
	decode?: (value: any) => any;
}

export function parseTableDefinition(tableName: string, columns: DataColumn[]) {
	const cols = columns.map(col => {
		let colDef = `${col.k} ${col.T}`;
		if (col.flags) colDef += ` ${col.flags}`;
		if (col.nullable) colDef += ` NULL`;
		else colDef += ` NOT NULL`;
		if (col.default) colDef += ` DEFAULT ${col.default}`;
		return colDef;
	}).join(',\n\t');
	const schema = `${tableName} (\n\t${cols}\n)`;
	const fields = columns.map(col => col.k);
	const publicFields = fields.filter(f =>     !columns.find(c => c.k === f && c.priviledged));
	const priviledgedFields = fields.filter(f => columns.find(c => c.k === f && c.priviledged));

	return { schema, fields, publicFields, priviledgedFields };
}