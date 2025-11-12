import { useEffect,useRef } from 'react'
import { useFloodStore } from '@/store/useFloodStore'

export function useaudio() {
const nivelalto = useFloodStore((state)=>state.currentData?.riskLevel)
const audio = useRef<HTMLAudioElement>()
useEffect (()=>
    {
        if(!audio.current){audio.current = new Audio("/beep-04.wav")
        audio.current.loop=true
        }
         if(nivelalto=="danger"){
            audio.current.play().catch(Error)
         }
        else{audio.current.pause()
        audio.current.currentTime=0
        }
        }
        ,[nivelalto]
       
)

}