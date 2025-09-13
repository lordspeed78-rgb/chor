"use client";

import React, { useEffect, useRef } from 'react';

export function AdBanner() {
  const adContainerRef = useRef<HTMLDivElement>(null);
  const scriptInjected = useRef(false);

  useEffect(() => {
    // Prevent the script from being injected multiple times
    if (scriptInjected.current || !adContainerRef.current) return;

    // The ad script works by finding a div with a specific ID and injecting the ad into it.
    // We create the container div first.
    const adContainerDiv = document.createElement('div');
    adContainerDiv.id = "container-2d7c6bbd60dd6f04c716f6da544e6361";
    adContainerRef.current.appendChild(adContainerDiv);

    // Then we create and append the script tag.
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = "//pl27632222.revenuecpmgate.com/2d7c6bbd60dd6f04c716f6da544e6361/invoke.js";
    
    adContainerRef.current.appendChild(script);

    scriptInjected.current = true;

  }, []);

  return <div ref={adContainerRef} className="flex justify-center items-center my-4"></div>;
}
