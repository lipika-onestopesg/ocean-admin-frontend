import { Extension } from '@tiptap/core'
import { Plugin } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'

export const ImageResize = Extension.create({
  name: 'imageResize',

  addOptions() {
    return {
      handleWidth: 10,
      handleHeight: 10,
      handleStyle: {
        backgroundColor: '#fff',
        border: '2px solid #0d6efd',
        borderRadius: '50%',
      },
    }
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          decorations(state) {
            const decorations = []
            const { doc, selection } = state

            doc.descendants((node, pos) => {
              if (node.type.name === 'image') {
                const decoration = Decoration.widget(pos + 1, () => {
                  const handle = document.createElement('div')
                  handle.className = 'image-resize-handle'
                  Object.assign(handle.style, this.options.handleStyle, {
                    width: `${this.options.handleWidth}px`,
                    height: `${this.options.handleHeight}px`,
                    position: 'absolute',
                    right: `-${this.options.handleWidth / 2}px`,
                    bottom: `-${this.options.handleHeight / 2}px`,
                    cursor: 'nwse-resize',
                  })

                  let startX, startY, startWidth, startHeight
                  let img

                  const onMouseDown = (e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    img = handle.parentNode.querySelector('img')
                    startX = e.clientX
                    startY = e.clientY
                    startWidth = parseInt(
                      document.defaultView.getComputedStyle(img).width,
                      10
                    )
                    startHeight = parseInt(
                      document.defaultView.getComputedStyle(img).height,
                      10
                    )

                    document.addEventListener('mousemove', onMouseMove)
                    document.addEventListener('mouseup', onMouseUp)
                  }

                  const onMouseMove = (e) => {
                    const { clientX, clientY } = e
                    const deltaX = clientX - startX
                    const deltaY = clientY - startY
                    const newWidth = startWidth + deltaX
                    const newHeight = startHeight + deltaY

                    img.style.width = `${newWidth}px`
                    img.style.height = `${newHeight}px`
                  }

                  const onMouseUp = () => {
                    document.removeEventListener('mousemove', onMouseMove)
                    document.removeEventListener('mouseup', onMouseUp)
                  }

                  handle.addEventListener('mousedown', onMouseDown)
                  return handle
                })

                decorations.push(decoration)
              }
            })

            return DecorationSet.create(doc, decorations)
          },
        },
      }),
    ]
  },
})