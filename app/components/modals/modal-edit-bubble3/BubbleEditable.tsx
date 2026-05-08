import { useCallback, useEffect, useRef } from "react";
import { Bubble, Comical, TailSpec } from "comicaljs";

export interface BubbleDetail {
    tail: TailSpec;
    x: number;
    y: number;
    content: string;
    bubble?: Bubble;
    character: string;
}

interface BubbleEditableProps {
    bubble: BubbleDetail;
    parentRef: React.RefObject<HTMLDivElement>;
    size: number;
    bubblesRef: React.MutableRefObject<BubbleDetail[]>;
    imageUrl: string;
}

const BubbleEditable: React.FC<BubbleEditableProps> = ({
    parentRef,
    bubble,
    bubblesRef,
    size,
    imageUrl,
}) => {
    const bubbleRef = useRef<HTMLDivElement>(null);
    const idxRef = useRef<number | null>(null);
    const movedRef = useRef<boolean>(false);

    const reposition = (bubbleEl: HTMLElement | null, parent: HTMLElement | null) => {
        if (!bubbleEl || !parent) return;

        const left = Number(bubbleEl.style.left.replace("%", ""));
        const top = Number(bubbleEl.style.top.replace("%", ""));
        bubbleEl.dataset.left = ((left * size) / 100).toString();
        bubbleEl.dataset.top = ((top * size) / 100).toString();
    };

    useEffect(() => {
        const container = parentRef.current;
        let startDragX = 0;
        let startDragY = 0;
        let dragWhat: HTMLElement | undefined = undefined;

        if (!container) return;

        const mouseDown = (ev: any) => {
            if (!parentRef.current) return;
            startDragX = ev.clientX;
            startDragY = ev.clientY;
            const dragBubble = Comical.getBubbleHit(
                container,
                ev.clientX - parentRef.current.getBoundingClientRect().left,
                ev.clientY - parentRef.current.getBoundingClientRect().top
            );
            dragWhat = dragBubble ? dragBubble.content : undefined;
        };

        const mouseMove = (ev: any) => {
            if (!parentRef.current) return;
            if (ev.buttons === 1 && dragWhat) {
                const deltaX = ev.clientX - startDragX;
                const deltaY = ev.clientY - startDragY;
                if (deltaX !== 0) {
                    const left = Number(dragWhat.dataset.left) + deltaX;
                    dragWhat.dataset.left = left.toString();
                    dragWhat.style.left = (left * 100) / size + "%";
                }
                if (deltaY !== 0) {
                    const top = Number(dragWhat.dataset.top) + deltaY;
                    dragWhat.dataset.top = top.toString();
                    dragWhat.style.top = (top * 100) / size + "%";
                }
                startDragX = ev.clientX;
                startDragY = ev.clientY;

                const idx = bubblesRef.current.map((b) => b.bubble?.content).indexOf(dragWhat);

                if (idx !== -1) {
                    bubblesRef.current = [
                        ...bubblesRef.current.slice(0, idx),
                        {
                            ...bubblesRef.current[idx],
                            x: +dragWhat.style.left.replace("%", "") / 100,
                            y: +dragWhat.style.top.replace("%", "") / 100,
                        },
                        ...bubblesRef.current.slice(idx + 1),
                    ];
                }
                movedRef.current = true;
            } else {
                const tail = (Comical.activeBubble as any).tails?.[0];
                if (tail && bubbleRef.current === tail.bubble?.content) {
                    const idx = bubblesRef.current
                        .map((b) => b.bubble?.content)
                        .indexOf(tail?.bubble.content);

                    if (idx !== -1) {
                        idxRef.current = idx;
                        bubblesRef.current = [
                            ...bubblesRef.current.slice(0, idx),
                            {
                                ...bubblesRef.current[idx],
                                tail: {
                                    ...tail.spec,
                                    tipX: tail.spec.tipX / size,
                                    tipY: tail.spec.tipY / size,
                                    midpointX: tail.spec.midpointX / size,
                                    midpointY: tail.spec.midpointY / size,
                                },
                                x: +tail.bubble.content.style.left.replace("%", ""),
                                y: +tail.bubble.content.style.top.replace("%", ""),
                            },
                            ...bubblesRef.current.slice(idx + 1),
                        ];
                    }
                }
            }
        };

        const mouseUp = (ev: any) => {
            if (movedRef.current) buildBubble();
        };

        const resize = () => {
            reposition(bubbleRef.current, container);
            Comical.update(container);
            Comical.stopEditing();
        };

        setTimeout(() => {
            reposition(bubbleRef.current, parentRef.current);
            buildBubble();

            document.addEventListener("mousedown", mouseDown);
            document.addEventListener("mousemove", mouseMove);
            document.addEventListener("mouseup", mouseUp);

            window.addEventListener("resize", resize);
        }, 200);

        return () => {
            setTimeout(() => {
                document.removeEventListener("mousedown", mouseDown);
                document.removeEventListener("mousemove", mouseMove);
                document.removeEventListener("mouseup", mouseUp);
                window.removeEventListener("resize", resize);
            }, 200);
        };
    }, []);

    const buildBubble = useCallback(() => {
        if (!bubbleRef.current || !parentRef.current) return;
        const bubbleObj = new Bubble(bubbleRef.current);

        bubbleObj.setBubbleSpec({
            version: "1.0",
            style: "speech",
            tails:
                idxRef.current != null
                    ? [
                          {
                              tipX: bubblesRef.current[idxRef.current].tail.tipX * size,
                              tipY: bubblesRef.current[idxRef.current].tail.tipY * size,
                              midpointX: bubblesRef.current[idxRef.current].tail.midpointX * size,
                              midpointY: bubblesRef.current[idxRef.current].tail.midpointY * size,
                              autoCurve: false,
                          },
                      ]
                    : [
                          {
                              tipX: bubble.tail.tipX * size,
                              tipY: bubble.tail.tipY * size,
                              midpointX: bubble.tail.midpointX * size,
                              midpointY: bubble.tail.midpointY * size,
                              autoCurve: false,
                          },
                      ],
            level: 1,
            backgroundColors: ["rgba(255,255,255,0.9)"],
            borderStyle: "none",
            outerBorderColor: "none",
        });

        Comical.startEditing([parentRef.current]);
        Comical.update(parentRef.current);

        const bubblesList = bubblesRef.current.map((p) => p.bubble?.content);
        const xList = bubblesRef.current.map((p) => p.x);

        if (
            bubblesList.includes(bubbleObj.content) &&
            bubble.x !== undefined &&
            xList.includes(bubble.x)
        ) {
            const idx = bubblesList.indexOf(bubbleObj.content);
            bubblesRef.current = [
                ...bubblesRef.current.slice(0, idx),
                { ...bubble, bubble: bubbleObj },
                ...bubblesRef.current.slice(idx + 1),
            ];
        } else if (!movedRef.current) {
            bubblesRef.current.push({ ...bubble, bubble: bubbleObj });
        } else {
            movedRef.current = false;
        }
    }, [bubble, bubblesRef, parentRef, size]);

    useEffect(() => {
        buildBubble();
    }, [bubble.content, buildBubble, imageUrl]);

    return (
        <div
            className="dialogue"
            ref={bubbleRef}
            style={{
                left: `${bubble.x * 100}%`,
                top: `${bubble.y * 100}%`,
                minWidth: "100px",
                minHeight: "50px",
                justifyContent: "center",
                alignItems: "center",
                display: "flex",
            }}
            data-left="0"
            data-top="0"
        >
            {bubble.content.includes("\n") ? (
                <pre
                    style={{
                        fontFamily: "'Anime Ace'",
                        fontSize: "16px",
                        userSelect: "none",
                        fontWeight: 400,
                        maxWidth: "200px",
                        whiteSpace: "pre-wrap",
                        color: "#472203",
                    }}
                >
                    {bubble.content}
                </pre>
            ) : (
                <div
                    style={{
                        fontFamily: "'Anime Ace'",
                        fontSize: "16px",
                        userSelect: "none",
                        fontWeight: 400,
                        maxWidth: "200px",
                        whiteSpace: "pre-wrap",
                        color: "#472203",
                    }}
                >
                    {bubble.content}
                </div>
            )}
        </div>
    );
};

export default BubbleEditable;
