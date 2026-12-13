import { Spinner } from 'glisse';

const PrivateLoading = () => (
  <div role='status'>
    <Spinner aria-label='Загрузка' /> Загружаем данные…
  </div>
);

export default PrivateLoading;
