import { KeyboardEvent, MouseEvent, useContext, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { FaGithub, FaYoutube } from "react-icons/fa"
import { LuChevronLeft, LuChevronRight, LuLink, LuMaximize2, LuX, LuZoomIn, LuZoomOut } from "react-icons/lu"
import { Project } from "../@types/ProjectType"
import { languageContext } from "../context/languageContext"
import { formatDescription } from "../utils/description"
import { fill } from "../utils/languageUtils"
import TechTags from "./TechTags"

interface ProjectModalProps {
    project: Project | null,
    list: Project[],
    onClose: () => void,
    onNavigate: (project: Project) => void,
}

const ProjectModal = ({ project, list, onClose, onNavigate }: ProjectModalProps) => {

    const { text } = useContext(languageContext)
    const dialogRef = useRef<HTMLDialogElement>(null)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        if (project && !dialog.open) dialog.showModal()
        if (!project && dialog.open) dialog.close()
        document.documentElement.classList.toggle('overflow-hidden', Boolean(project))
    }, [project])

    useEffect(() => () => document.documentElement.classList.remove('overflow-hidden'), [])

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: 0 })
    }, [project?.slug])

    const index = project ? list.findIndex(p => p.slug === project.slug) : -1
    const previous = index > 0 ? list[index - 1] : null
    const next = index >= 0 && index < list.length - 1 ? list[index + 1] : null

    const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
        if (event.key === 'ArrowLeft' && previous) onNavigate(previous)
        if (event.key === 'ArrowRight' && next) onNavigate(next)
    }

    const isGithub = project?.url.includes('github.com')

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="project-title"
            onCancel={event => { event.preventDefault(); onClose() }}
            onKeyDown={onKeyDown}
            onClick={event => { if (event.target === dialogRef.current) onClose() }}
            className="project-dialog m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-midnight p-0 text-foam sm:m-auto sm:h-[min(48rem,calc(100dvh-3rem))] sm:w-[min(74rem,calc(100vw-3rem))] sm:rounded-[28px] sm:ring-1 sm:ring-glow/20">
            {project && (
                <div className="flex h-full flex-col lg:flex-row">
                    <Gallery key={project.slug} images={project.images} name={project.name} />

                    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-6 pt-8 pb-6 sm:px-10 sm:pt-10">
                            <div className="flex items-center justify-between gap-4 pr-12 text-sm">
                                <span className="text-glow">{text.projects.categories[project.category]}</span>
                                {index >= 0 && <span className="font-gauge text-xs text-foam/55">{fill(text.projects.position, { n: index + 1, total: list.length })}</span>}
                            </div>
                            <h2 id="project-title" className="mt-3 text-4xl leading-[0.95] font-bold tracking-[-0.03em] sm:text-5xl">{project.name}</h2>

                            {(project.url || project.vid) && (
                                <div className="mt-6 flex flex-wrap gap-3">
                                    {project.url && (
                                        <a href={project.url} target="_blank" rel="noreferrer"
                                            className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 font-semibold text-ink transition-transform hover:-translate-y-0.5">
                                            {isGithub ? <FaGithub aria-hidden /> : <LuLink aria-hidden />} {text.projects.code}
                                        </a>
                                    )}
                                    {project.vid && (
                                        <a href={project.vid} target="_blank" rel="noreferrer"
                                            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-semibold ring-1 ring-foam/30 transition-colors hover:bg-white/8 hover:ring-foam/60">
                                            <FaYoutube aria-hidden className="text-coral" /> {text.projects.video}
                                        </a>
                                    )}
                                </div>
                            )}

                            {project.technologies.length > 0 && (
                                <div className="mt-8">
                                    <h3 className="text-sm text-foam/60">{text.projects.builtWith}</h3>
                                    <div className="mt-2"><TechTags technologies={project.technologies} size="md" /></div>
                                </div>
                            )}

                            <div
                                className="project-log mt-8 max-w-[64ch] leading-relaxed text-foam/85"
                                // Descriptions come from our own YAML (trusted HTML).
                                dangerouslySetInnerHTML={{ __html: formatDescription(project.description) }} />
                        </div>

                        <nav aria-label={text.projects.title} className="flex shrink-0 items-stretch gap-2 border-t border-white/10 p-3 sm:p-4">
                            <button type="button" disabled={!previous} onClick={() => previous && onNavigate(previous)}
                                aria-label={text.projects.previous}
                                className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-3 py-2 text-left transition-colors hover:bg-white/6 disabled:opacity-30">
                                <LuChevronLeft aria-hidden className="shrink-0 text-xl" />
                                <span className="truncate text-sm">{previous?.name}</span>
                            </button>
                            <button type="button" disabled={!next} onClick={() => next && onNavigate(next)}
                                aria-label={text.projects.next}
                                className="flex min-w-0 flex-1 items-center justify-end gap-2 rounded-2xl px-3 py-2 text-right transition-colors hover:bg-white/6 disabled:opacity-30">
                                <span className="truncate text-sm">{next?.name}</span>
                                <LuChevronRight aria-hidden className="shrink-0 text-xl" />
                            </button>
                        </nav>
                    </div>

                    <button type="button" onClick={onClose} aria-label={text.projects.close} autoFocus
                        className="glass absolute top-4 right-4 grid size-11 place-items-center rounded-full text-xl ring-1 ring-white/15 transition-colors hover:bg-white/15">
                        <LuX aria-hidden />
                    </button>
                </div>
            )}
        </dialog>
    )
}

const roundButton = 'glass grid size-10 place-items-center rounded-full text-xl ring-1 ring-white/15 transition-colors hover:bg-white/15'

const ImageArrows = ({ onPrevious, onNext }: { onPrevious: () => void, onNext: () => void }) => {

    const { text } = useContext(languageContext)

    return (
        <>
            <button type="button" onClick={onPrevious} aria-label={text.projects.previousImage}
                className={`${roundButton} absolute top-1/2 left-3 -translate-y-1/2`}>
                <LuChevronLeft aria-hidden />
            </button>
            <button type="button" onClick={onNext} aria-label={text.projects.nextImage}
                className={`${roundButton} absolute top-1/2 right-3 -translate-y-1/2`}>
                <LuChevronRight aria-hidden />
            </button>
        </>
    )
}

/** Project images with arrows and dots; clicking one opens it full screen, where it can be zoomed. */
const Gallery = ({ images, name }: { images: string[], name: string }) => {

    const { text } = useContext(languageContext)
    const [current, setCurrent] = useState(0)
    const [zoomed, setZoomed] = useState(false)
    const lightboxRef = useRef<HTMLDialogElement>(null)
    const viewportRef = useRef<HTMLDivElement>(null)

    const count = images.length
    const show = (i: number) => {
        setCurrent((i + count) % count)
        setZoomed(false)
    }
    const position = fill(text.projects.imagePosition, { n: current + 1, total: count })
    const label = count > 1 ? `${name} (${position})` : name

    const isArrow = (key: string) => key === 'ArrowLeft' || key === 'ArrowRight'
    const step = (key: string) => show(current + (key === 'ArrowLeft' ? -1 : 1))

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (count < 2 || !isArrow(event.key)) return
        // Keep the dialog from switching projects while browsing images.
        event.stopPropagation()
        step(event.key)
    }

    const onLightboxKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
        if (!isArrow(event.key)) return
        event.stopPropagation()
        // Zoomed in, the arrows scroll the image instead.
        if (count > 1 && !zoomed) step(event.key)
    }

    /** Zooms in centered on the clicked point, or on the middle when there is none. */
    const toggleZoom = (event?: MouseEvent<HTMLImageElement>) => {
        if (zoomed) return setZoomed(false)
        const rect = event?.currentTarget.getBoundingClientRect()
        const x = event && rect ? (event.clientX - rect.left) / rect.width : 0.5
        const y = event && rect ? (event.clientY - rect.top) / rect.height : 0.5
        flushSync(() => setZoomed(true))
        const viewport = viewportRef.current
        viewport?.scrollTo({
            left: x * viewport.scrollWidth - viewport.clientWidth / 2,
            top: y * viewport.scrollHeight - viewport.clientHeight / 2,
        })
    }

    const closeLightbox = () => lightboxRef.current?.close()

    return (
        <div onKeyDown={onKeyDown} className="relative h-60 shrink-0 overflow-hidden bg-abyss sm:h-72 lg:h-full lg:w-[52%]">
            <img src={images[current]} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-2xl" />
            <button type="button" onClick={() => lightboxRef.current?.showModal()} aria-label={`${text.projects.enlarge}: ${label}`}
                className="group/image relative size-full cursor-zoom-in">
                <img src={images[current]} alt="" className="size-full object-contain p-4 lg:p-8" />
                <span aria-hidden className={`${roundButton} absolute top-4 left-4 size-9 text-base opacity-70 group-hover/image:opacity-100`}>
                    <LuMaximize2 />
                </span>
            </button>

            {count > 1 && (
                <>
                    <ImageArrows onPrevious={() => show(current - 1)} onNext={() => show(current + 1)} />
                    <div className="absolute inset-x-0 bottom-2 flex justify-center">
                        {images.map((image, i) => (
                            <button key={image} type="button" onClick={() => show(i)}
                                aria-label={fill(text.projects.imagePosition, { n: i + 1, total: count })}
                                aria-current={i === current}
                                className="group/dot p-1.5">
                                <span className={`block h-1.5 rounded-full transition-[width,background-color] ${i === current ? 'w-5 bg-foam' : 'w-1.5 bg-foam/45 group-hover/dot:bg-foam/75'}`} />
                            </button>
                        ))}
                    </div>
                </>
            )}

            <dialog
                ref={lightboxRef}
                aria-label={label}
                // React bubbles `cancel` up its tree: Escape should close only the image, not the project.
                onCancel={event => event.stopPropagation()}
                onClose={() => setZoomed(false)}
                onKeyDown={onLightboxKeyDown}
                className="m-0 h-dvh max-h-none w-screen max-w-none bg-abyss/95 p-0 text-foam backdrop:bg-transparent">
                <div ref={viewportRef} onClick={event => { if (event.target === event.currentTarget) closeLightbox() }}
                    className={`flex size-full overflow-auto ${zoomed ? '' : 'p-4 sm:p-14'}`}>
                    <img src={images[current]} alt={label} onClick={toggleZoom}
                        className={`m-auto ${zoomed ? 'max-w-none min-w-[150%] shrink-0 cursor-zoom-out' : 'max-h-full max-w-full min-h-0 min-w-0 cursor-zoom-in object-contain'}`} />
                </div>

                {count > 1 && <span className="glass absolute top-4 left-4 rounded-full px-4 py-2 font-gauge text-xs ring-1 ring-white/15">{position}</span>}
                <div className="absolute top-4 right-4 flex gap-2">
                    <button type="button" onClick={() => toggleZoom()} aria-label={zoomed ? text.projects.zoomOut : text.projects.zoomIn} className={roundButton}>
                        {zoomed ? <LuZoomOut aria-hidden /> : <LuZoomIn aria-hidden />}
                    </button>
                    <button type="button" onClick={closeLightbox} aria-label={text.projects.closeImage} className={roundButton}>
                        <LuX aria-hidden />
                    </button>
                </div>
                {count > 1 && <ImageArrows onPrevious={() => show(current - 1)} onNext={() => show(current + 1)} />}
            </dialog>
        </div>
    )
}

export default ProjectModal
