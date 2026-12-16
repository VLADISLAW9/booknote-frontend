const bookPluralRules = new Intl.PluralRules('ru');

interface BookCountProps {
  count: number;
}

export const BookCount = ({ count }: BookCountProps) => {
  const plural = bookPluralRules.select(count);
  const noun = plural === 'one' ? 'книга' : plural === 'few' ? 'книги' : 'книг';

  return (
    <p className='mt-2.5 leading-6 text-muted tabular-nums'>
      {count} {noun}
    </p>
  );
};
