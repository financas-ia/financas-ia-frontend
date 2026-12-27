import { parseReply, type TextPart } from "@/features/chatbot/utils/formatReply";

function Parts({ parts }: { parts: TextPart[] }) {
    return parts.map((part, index) =>
        part.bold ? <strong key={index}>{part.text}</strong> : <span key={index}>{part.text}</span>
    );
}

export default function ReplyText({ content }: { content: string }) {
    return (
        <div className="flex flex-col gap-2 break-words leading-relaxed">
            {parseReply(content).map((block, index) => {
                if (block.type === "list") {
                    const List = block.ordered ? "ol" : "ul";
                    return (
                        <List key={index} className={`flex flex-col gap-1 pl-5 ${block.ordered ? "list-decimal" : "list-disc"}`}>
                            {block.items.map((item, itemIndex) => (
                                <li key={itemIndex} className="marker:text-(--color-primary)">
                                    <Parts parts={item} />
                                </li>
                            ))}
                        </List>
                    );
                }
                return (
                    <p key={index} className={block.type === "heading" ? "font-semibold" : "whitespace-pre-wrap"}>
                        <Parts parts={block.parts} />
                    </p>
                );
            })}
        </div>
    );
}
