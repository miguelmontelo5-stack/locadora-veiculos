import Button from './Button';

export interface TableColumn<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  extraActions?: (item: T) => React.ReactNode;
  emptyMessage?: string;
}

function Table<T>({
  columns,
  data,
  keyExtractor,
  onEdit,
  onDelete,
  extraActions,
  emptyMessage = 'Nenhum registro encontrado.',
}: TableProps<T>) {
  const hasActions = Boolean(onEdit ?? onDelete ?? extraActions);

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle mb-0">
        <thead className="table-dark">
          <tr>
            {columns.map((col) => (
              <th key={col.header} scope="col">
                {col.header}
              </th>
            ))}
            {hasActions && (
              <th scope="col" className="text-center">
                Ações
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (hasActions ? 1 : 0)}
                className="text-center text-muted py-4"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={keyExtractor(item)}>
                {columns.map((col) => (
                  <td key={col.header}>
                    {col.render
                      ? col.render(item)
                      : col.accessor !== undefined
                        ? String(item[col.accessor] ?? '')
                        : null}
                  </td>
                ))}
                {hasActions && (
                  <td className="text-center">
                    <div className="d-flex gap-1 justify-content-center flex-wrap">
                      {extraActions && extraActions(item)}
                      {onEdit && (
                        <Button
                          label="Editar"
                          variant="warning"
                          size="sm"
                          onClick={() => onEdit(item)}
                        />
                      )}
                      {onDelete && (
                        <Button
                          label="Excluir"
                          variant="danger"
                          size="sm"
                          onClick={() => onDelete(item)}
                        />
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
