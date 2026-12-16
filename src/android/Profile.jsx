import { useRef, useState } from 'react'
import { Camera, Pencil, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ApexPrism } from '@/components/motifs/VigorMotifs'

async function resize(file, kind) {
  const image = await createImageBitmap(file)
  try {
    const scale = Math.min(1, (kind === 'photo' ? 320 : 960) / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.floor(image.width * scale))
    canvas.height = Math.max(1, Math.floor(image.height * scale))
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.82)
  } finally {
    image.close()
  }
}

export default function Profile({ name, personal, save, dialog, setDialog, Sheet }) {
  const [message, setMessage] = useState('')
  const [text, setText] = useState('')
  const file = useRef()
  const kind = dialog?.picture
  const close = () => setDialog(null)
  const open = (picture) => {
    setMessage('')
    setDialog({ picture })
  }
  const display = personal.nickname || name
  return (
    <>
      <div
        className="hero account-art"
        style={personal.banner ? { backgroundImage: 'url(' + personal.banner + ')' } : {}}
      >
        {!personal.banner && (
          <ApexPrism state="idle" size={132} interactive label="Apex Prism emblem" />
        )}
        <button
          className="icon absolute top-3 right-3"
          aria-label="Edit banner"
          onClick={() => open('banner')}
        >
          <Camera size={19} />
        </button>
      </div>
      <button className="avatar" onClick={() => open('photo')} aria-label="Edit profile picture">
        {personal.photo ? <img src={personal.photo} alt="" /> : <UserRound size={34} />}
        <Camera className="absolute right-0 bottom-0 bg-primary text-black rounded-full p-1" size={24} />
      </button>
      <div className="row">
        <h1 className="text-4xl">{display}</h1>
        <button
          className="icon"
          aria-label="Edit name"
          onClick={() => {
            setText(display)
            setDialog({ nickname: true })
          }}
        >
          <Pencil size={17} />
        </button>
      </div>
      {dialog?.nickname && (
        <Sheet title="Display name" close={close}>
          <input
            aria-label="Name"
            className="w-full"
            value={text}
            maxLength={36}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            className="w-full"
            disabled={!text.trim()}
            onClick={() => {
              if (save({ nickname: text.trim() })) close()
            }}
          >
            Save name
          </Button>
        </Sheet>
      )}
      {kind && (
        <Sheet title={kind === 'photo' ? 'Profile photo' : 'Banner'} close={close}>
          {message && <p>{message}</p>}
          <input
            hidden
            ref={file}
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files[0]
              if (!f) return
              e.target.value = ''
              try {
                const result = await resize(f, kind)
                if (save({ [kind]: result })) close()
              } catch {
                setMessage('Could not load that image. Try a JPEG or PNG.')
              }
            }}
          />
          <Button className="w-full" onClick={() => file.current.click()}>
            {personal[kind] ? 'Replace image' : 'Choose image'}
          </Button>
          {personal[kind] && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                if (save({ [kind]: null })) close()
              }}
            >
              Restore default
            </Button>
          )}
        </Sheet>
      )}
    </>
  )
}
