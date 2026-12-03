import { ClipboardPaste, LoaderCircle, Search } from "lucide-react";
import type { ClipboardEvent, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extractYouTubeUrls } from "@/lib/youtube";

interface UrlInputProps {
  url: string;
  disabled?: boolean;
  isLoading?: boolean;
  onUrlChange: (url: string) => void;
  onPaste: () => void;
  onPasteText: (text: string) => void;
  onSubmit: () => void;
}

export function UrlInput({
  url,
  disabled = false,
  isLoading = false,
  onUrlChange,
  onPaste,
  onPasteText,
  onSubmit,
}: UrlInputProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    if (extractYouTubeUrls(text).length > 1) {
      event.preventDefault();
      onPasteText(text);
    }
  }

  return (
    <form className="space-y-2" onSubmit={handleSubmit}>
      <Label htmlFor="youtube-url">YouTube URL</Label>
      <p className="text-xs text-muted-foreground">
        링크를 여러 개 붙여넣으면 현재 설정으로 하나씩 받습니다.
      </p>
      <div className="flex flex-wrap gap-2">
        <Input
          id="youtube-url"
          value={url}
          disabled={disabled}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="URL 하나, 또는 여러 링크를 붙여넣으세요"
          aria-busy={isLoading}
          className="h-9 min-w-0 flex-1"
          onChange={(event) => onUrlChange(event.currentTarget.value)}
          onPaste={handlePaste}
        />
        <Button
          type="button"
          variant="outline"
          disabled={disabled || isLoading}
          className="h-9 shrink-0"
          onClick={onPaste}
        >
          <ClipboardPaste />
          붙여넣기
        </Button>
        <Button type="submit" disabled={disabled || isLoading} className="h-9 shrink-0">
          {isLoading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <Search />
          )}
          조회
        </Button>
      </div>
    </form>
  );
}
