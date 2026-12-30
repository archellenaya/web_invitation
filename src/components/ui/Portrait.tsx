interface Props {
  photo: { src: string; alt: string; width: number; height: number; srcSet: string }
  sizes: string
  priority?: boolean
}

export function Portrait({ photo, sizes, priority = false }: Props) {
  const { src, alt, width, height, srcSet } = photo
  return (
    <img src={src} alt={alt} width={width} height={height} srcSet={srcSet} className="portrait" sizes={sizes}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} />
  )
}
