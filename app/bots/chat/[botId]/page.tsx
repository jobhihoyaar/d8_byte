// app/bots/chat/[botId]/page.tsx
import ChatDetail from '@/components/bot/ChatDetail';
import {use} from "react";

export default async function BotChatPage({
                                              params,
                                          }: {
    params: any;
}) {
    // @ts-ignore
    const { botId } = params;
    console.log("Sending botId as ", botId);
    return <ChatDetail botId={botId} />;
}
