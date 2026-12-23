"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** A YouTube thumbnail. Our server fetches it from YouTube, which is sometimes slow the first time, so it tries again. */
export function Thumbnail(props: ImageProps) {
  const [tries, setTries] = useState(0);
  return <Image key={tries} {...props} alt={props.alt} onError={() => tries < 3 && setTimeout(() => setTries(tries + 1), 1500)} />;
}
