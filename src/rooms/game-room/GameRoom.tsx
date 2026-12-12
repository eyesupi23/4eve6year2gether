import { useParams } from 'react-router-dom'
import { Door } from '../../components/Door'
import { RoomScene } from '../../components/RoomScene'
import { Plant } from '../../components/decor/Decor'
import { ChristmasTree } from '../../components/decor/Christmas'
import { useSeason } from '../../theme/season'
import NotFound from '../../pages/NotFound'
import LockedRoom from '../../pages/LockedRoom'
import { isLocked } from '../../config/doors'
import QuizRoom from './QuizRoom'
import NoteRun from './runner/NoteRun'

/**
 * ห้องเกม: มี 2 ประตูให้เลือกเล่นต่อ
 * - /room/game/quiz  ห้องตอบคำถาม
 * - /room/game/run   เกมวิ่งเก็บคะแนน FEVE RUN
 */
const quizDoor = { slug: 'quiz', doorLabel: 'แฟนพันธุ์แท้ 4EVE', title: 'ห้องตอบคำถาม', doorColor: '#d39a95', emblem: 'question' as const }
const runDoor = { slug: 'run', doorLabel: 'ฟีฟ วิ่ง ฟีฟ!', title: 'วิ่งให้สุด แล้วหยุดเพราะตาลาย', doorColor: '#9fb3c8', emblem: 'music' as const }

export default function GameRoom() {
  const { sub } = useParams()
  const { christmas } = useSeason()

  if ((sub === 'quiz' || sub === 'run') && isLocked(`game/${sub}`)) return <LockedRoom backTo="/room/game" backLabel="กลับห้องเกม" />
  if (sub === 'quiz') return <QuizRoom />
  if (sub === 'run') return <NoteRun />
  if (sub) return <NotFound />

  return (
    <RoomScene
      title="GAME ROOM"
      emblem="game"
      grounded
      description="เลือกประตูเกมที่อยากเล่น"
      floor={
        <div className="relative mx-auto flex max-w-3xl items-end justify-between">
          <Plant className="mb-2 origin-bottom scale-125" />
          {christmas ? <ChristmasTree className="mb-1 h-24 sm:h-32" /> : <Plant className="mb-2 origin-bottom scale-125" />}
        </div>
      }
    >
      <div className="flex flex-nowrap items-end justify-center gap-x-10 pt-4 sm:gap-x-24">
        <Door room={quizDoor} to="/room/game/quiz" locked={isLocked('game/quiz')} />
        <Door room={runDoor} to="/room/game/run" locked={isLocked('game/run')} />
      </div>
    </RoomScene>
  )
}
