import Image from "next/image"

export default function Home() {
  return (
    <>
      <Image
        src="/mascot/happy.svg"
        alt=""
        width={128}
        height={117}
        className="light-art"
        loading="eager"
        unoptimized
      />
      <Image
        src="/mascot/happy-dark.svg"
        alt=""
        width={128}
        height={117}
        className="dark-art"
        loading="eager"
        unoptimized
      />
      <h1 className="text-display-compact desktop:text-display">
        Little sounds.
        <br />
        Big feelings.
      </h1>
    </>
  )
}
