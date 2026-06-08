"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Memory } from "@/types";
import { MapPin } from "lucide-react";

type Props = {
  memory: Memory;
  onClick: () => void;
  isSelected: boolean;
};

export default function MemoryListItem({ memory, onClick, isSelected }: Props) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left"
      aria-current={isSelected ? "true" : undefined}
    >
      <Card
        className={
          `border-b transition-colors ${
            isSelected ? "bg-accent border-primary" : "hover:bg-accent"
          }`
        }
      >
        <CardHeader className="p-4">
          <div className="flex items-center">
            {memory.imageUrl ? (
              <img
                src={memory.imageUrl}
                alt={memory.title}
                className="h-8 w-8 mr-2 rounded object-cover border"
              />
            ) : (
              <span className="text-xl mr-3">{memory.pin || '❤️'}</span>
            )}
            <CardTitle className="text-md font-semibold truncate">{memory.title}</CardTitle>
          </div>
          {memory.description ? (
            <CardDescription className="truncate text-sm mt-1">{memory.description}</CardDescription>
          ) : null}
        </CardHeader>
      </Card>
    </button>
  );
}