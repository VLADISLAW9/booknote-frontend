interface BookCountProps {
  count: number;
}

export const BookCount = ({ count }: BookCountProps) => {
  if (!count) return null;

  return <p className='mt-2.5 text-muted'>Обретение покоя на страницах {count} книг</p>;
};
