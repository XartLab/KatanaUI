// SPDX-License-Identifier: MIT
// ConsensusBlock 实现已下沉至 patterns/consensus-block-view.tsx（L2），消除 quant -> blocks 禁边；此处保留转出兼容。
export {
  ConsensusBlock,
  countConsensus,
  type ConsensusBlockProps,
  type ConsensusParty,
  type ConsensusPartyId,
  type ConsensusState,
  type ConsensusVerdict,
} from '../../patterns/consensus-block-view.tsx'
