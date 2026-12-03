const UneaverSites = (() => {
  // Sites marked primary sit in the main list. The rest live under "Show more",
  // unless you are on one of them, in which case it moves up on its own.
  const list = [
    {
      id: "instagram",
      name: "Instagram Reels",
      description: "Reels keep playing",
      hosts: ["instagram.com"],
      primary: true,
    },
    {
      id: "tiktok",
      name: "TikTok",
      description: "Videos keep playing",
      hosts: ["tiktok.com"],
      primary: true,
    },
    {
      id: "youtube",
      name: "YouTube",
      description: "Videos keep playing",
      hosts: ["youtube.com"],
      skipPaths: ["/shorts"],
      primary: true,
    },
    {
      id: "x",
      name: "X",
      description: "Videos keep playing",
      hosts: ["x.com", "twitter.com"],
    },
    {
      id: "facebook",
      name: "Facebook",
      description: "Reels and videos keep playing",
      hosts: ["facebook.com"],
    },
    {
      id: "youtube-shorts",
      name: "YouTube Shorts",
      description: "Shorts keep playing",
      hosts: ["youtube.com"],
      onlyPaths: ["/shorts"],
    },
    {
      id: "threads",
      name: "Threads",
      description: "Videos keep playing",
      hosts: ["threads.com", "threads.net"],
    },
    {
      id: "reddit",
      name: "Reddit",
      description: "Videos keep playing",
      hosts: ["reddit.com"],
    },
    {
      id: "snapchat",
      name: "Snapchat Spotlight",
      description: "Spotlight keeps playing",
      hosts: ["snapchat.com"],
    },
    {
      id: "pinterest",
      name: "Pinterest",
      description: "Videos keep playing",
      hosts: ["pinterest.com"],
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      description: "Videos keep playing",
      hosts: ["linkedin.com"],
    },
    {
      id: "twitch",
      name: "Twitch",
      description: "Streams keep playing",
      hosts: ["twitch.tv"],
    },
  ];

  function hostMatches(site, hostname) {
    return site.hosts.some(
      (host) => hostname === host || hostname.endsWith("." + host)
    );
  }

  function pathMatches(site, pathname) {
    const under = (prefix) =>
      pathname === prefix || pathname.startsWith(prefix + "/");

    if (site.onlyPaths && !site.onlyPaths.some(under)) return false;
    if (site.skipPaths && site.skipPaths.some(under)) return false;
    return true;
  }

  function find(hostname, pathname) {
    return list.find(
      (site) => hostMatches(site, hostname) && pathMatches(site, pathname)
    );
  }

  return { list, find };
})();
