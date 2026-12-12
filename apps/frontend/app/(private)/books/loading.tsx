import { Spinner } from 'glisse';

const BooksLoading = () => (
  <div role='status'>
    <Spinner aria-label='Загрузка' /> Загружаем данные…
  </div>
);

export default BooksLoading;
