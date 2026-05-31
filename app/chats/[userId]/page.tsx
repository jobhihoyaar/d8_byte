import ChatDetail from '@/components/chat/ChatDetail';
import { use } from 'react';

export default function ChatDetailPage({
    params
}: {
    params: any
}) {
    // Properly resolve params using React.use()
    // @ts-ignore
    const { userId } = use(params);
    return <ChatDetail userId={userId} />;
}
