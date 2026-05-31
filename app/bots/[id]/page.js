import BotDetail from "@/components/BotDetail";
import { AiBots } from "@/lib/aiBots";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
    return AiBots.map((bot) => ({ id: bot.id }));
}

export default async function Page({ params }) {
    const { id } = params;
    const bot = AiBots.find((b) => b.id === id);

    if (!bot) {
        return notFound();
    }

    return <BotDetail bot={bot} />;
}
