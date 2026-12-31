import { parseReply, splitLabel, type TextPart } from "@/features/chatbot/utils/formatReply";

function Parts({ parts }: { parts: TextPart[] }) {
    return parts.map((part, index) =>
        part.bold ? <strong key={index}>{part.text}</strong> : <span key={index}>{part.text}</span>
    );
}

function Item({ parts }: { parts: TextPart[] }) {
    const labeled = splitLabel(parts);
    if (!labeled) return <Parts parts={parts} />;

    return (
        <>
            <span className="font-semibold text-(--color-muted)">{labeled.label}</span>{" "}
            <span className="tabular-nums">
                <Parts parts={labeled.value} />
            </span>
        </>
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
                                    <Item parts={item} />
                                </li>
                            ))}
                        </List>
                    );
                }
                if (block.type === "heading") {
                    return (
                        <p
                            key={index}
                            className="text-base font-semibold text-(--color-primary-text) not-first:mt-2 not-first:border-t not-first:border-(--color-border-strong) not-first:pt-3"
                        >
                            <Parts parts={block.parts} />
                        </p>
                    );
                }
                return (
                    <p key={index} className="whitespace-pre-wrap">
                        <Parts parts={block.parts} />
                    </p>
                );
            })}
        </div>
    );
}
