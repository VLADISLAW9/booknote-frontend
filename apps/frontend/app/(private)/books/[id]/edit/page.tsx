import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getApiBookById } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

import { BookForm } from '../../(components)';

interface BookEditPageParams {
  id: string;
}

interface BookEditPageProps {
  params: Promise<BookEditPageParams>;
}

const BookEditPage = async (props: BookEditPageProps) => {
  const params = await props.params;
  const getApiBookByIdResponse = await getApiBookById({ path: { id: params.id } });

  const book = getApiBookByIdResponse.data.success ? getApiBookByIdResponse.data.data : null;

  if (!book) return notFound();

  return (
    <div className='grid gap-3'>
      <Link
        className='inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-sm font-medium hover:underline'
        href={ROUTES.BOOK(book.id)}
      >
        <ArrowLeft aria-hidden='true' size={16} />
        К книге
      </Link>
      <BookForm action='edit' initialValues={book} />
    </div>
  );
};

export default BookEditPage;
